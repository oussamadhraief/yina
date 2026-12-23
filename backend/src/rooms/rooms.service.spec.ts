import { ForbiddenException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Room } from '../entities/room.entity';
import { RoomParticipant } from '../entities/room-participant.entity';
import { RoomsService } from './rooms.service';

describe('RoomsService access control', () => {
  let participants: { findOne: jest.Mock };
  let service: RoomsService;

  beforeEach(() => {
    participants = { findOne: jest.fn() };
    service = new RoomsService({} as Repository<Room>, participants as unknown as Repository<RoomParticipant>);
  });

  it('checks membership for the requested room and user', async () => {
    participants.findOne.mockResolvedValue({ userId: 'alice', roomId: 'room-1' });
    await expect(service.isUserInRoom('alice', 'room-1')).resolves.toBe(true);
    expect(participants.findOne).toHaveBeenCalledWith({ where: { userId: 'alice', roomId: 'room-1' } });
  });

  it('allows access for a member', async () => {
    participants.findOne.mockResolvedValue({ userId: 'alice', roomId: 'room-1' });
    await expect(service.validateUserAccess('alice', 'room-1')).resolves.toBeUndefined();
  });

  it('denies access to a non-member', async () => {
    participants.findOne.mockResolvedValue(null);
    await expect(service.validateUserAccess('eve', 'room-1')).rejects.toThrow(ForbiddenException);
  });
});
