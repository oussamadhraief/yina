import { BadRequestException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UsersService } from './users.service';

describe('UsersService password changes', () => {
  const oldPassword = 'original-test-password';
  const newPassword = 'replacement-test-password';
  let originalHash: string;
  let user: { id: string; password: string };
  let users: { findOne: jest.Mock; save: jest.Mock };
  let service: UsersService;

  beforeAll(async () => {
    originalHash = await bcrypt.hash(oldPassword, 4);
  });

  beforeEach(() => {
    user = { id: 'demo-user', password: originalHash };
    users = { findOne: jest.fn().mockResolvedValue(user), save: jest.fn() };
    service = new UsersService(users as unknown as Repository<User>);
  });

  it('rejects an incorrect existing password without changing its stored hash', async () => {
    await expect(service.changePassword(user.id, {
      currentPassword: 'wrong-password',
      newPassword,
    })).rejects.toThrow(BadRequestException);
    expect(user.password).toBe(originalHash);
    expect(users.save).not.toHaveBeenCalled();
  });

  it('hashes a replacement password and invalidates the previous password', async () => {
    await expect(service.changePassword(user.id, {
      currentPassword: oldPassword,
      newPassword,
    })).resolves.toEqual({ message: 'Password changed successfully' });

    expect(user.password).not.toBe(newPassword);
    expect(user.password).not.toBe(originalHash);
    await expect(bcrypt.compare(newPassword, user.password)).resolves.toBe(true);
    await expect(bcrypt.compare(oldPassword, user.password)).resolves.toBe(false);
    expect(users.save).toHaveBeenCalledWith(user);
  });

  it('rejects attempts to change a missing account', async () => {
    users.findOne.mockResolvedValue(null);
    await expect(service.changePassword(user.id, {
      currentPassword: oldPassword,
      newPassword,
    })).rejects.toThrow(NotFoundException);
    expect(users.save).not.toHaveBeenCalled();
  });
});
