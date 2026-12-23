import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { FriendRequest, FriendRequestStatus } from '../entities/friend-request.entity';
import { User } from '../entities/user.entity';
import { FriendsService } from './friends.service';

describe('FriendsService', () => {
  const senderId = 'sender';
  const receiverId = 'receiver';
  const requestId = 'request';
  let requests: {
    findOne: jest.Mock; create: jest.Mock; save: jest.Mock; remove: jest.Mock;
  };
  let users: { findOne: jest.Mock };
  let service: FriendsService;

  beforeEach(() => {
    requests = {
      findOne: jest.fn(),
      create: jest.fn((request) => request),
      save: jest.fn(async (request) => request),
      remove: jest.fn(),
    };
    users = { findOne: jest.fn().mockResolvedValue({ id: receiverId }) };
    service = new FriendsService(
      requests as unknown as Repository<FriendRequest>,
      users as unknown as Repository<User>,
    );
  });

  it('rejects self-requests before looking up or saving any user data', async () => {
    await expect(service.sendFriendRequest(senderId, senderId)).rejects.toThrow(BadRequestException);
    expect(users.findOne).not.toHaveBeenCalled();
    expect(requests.save).not.toHaveBeenCalled();
  });

  it('rejects requests to unknown users', async () => {
    users.findOne.mockResolvedValue(null);
    await expect(service.sendFriendRequest(senderId, receiverId)).rejects.toThrow(NotFoundException);
    expect(requests.save).not.toHaveBeenCalled();
  });

  it('rejects duplicate pending requests even when the direction is reversed', async () => {
    requests.findOne.mockResolvedValue({ senderId: receiverId, receiverId: senderId });
    await expect(service.sendFriendRequest(senderId, receiverId)).rejects.toThrow(ConflictException);
    expect(requests.findOne).toHaveBeenCalledWith({
      where: [
        { senderId, receiverId, status: FriendRequestStatus.PENDING },
        { senderId: receiverId, receiverId: senderId, status: FriendRequestStatus.PENDING },
      ],
    });
    expect(requests.save).not.toHaveBeenCalled();
  });

  it('creates a new pending request only when no existing request or friendship is found', async () => {
    requests.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
    await expect(service.sendFriendRequest(senderId, receiverId)).resolves.toEqual({
      senderId, receiverId, status: FriendRequestStatus.PENDING,
    });
    expect(requests.save).toHaveBeenCalledTimes(1);
  });

  it('does not allow the sender to accept a pending request', async () => {
    requests.findOne.mockResolvedValue({ id: requestId, senderId, receiverId, status: FriendRequestStatus.PENDING });
    await expect(service.acceptFriendRequest(requestId, senderId)).rejects.toThrow(BadRequestException);
    expect(requests.save).not.toHaveBeenCalled();
  });

  it('allows the intended recipient to accept a pending request', async () => {
    requests.findOne.mockResolvedValue({ id: requestId, senderId, receiverId, status: FriendRequestStatus.PENDING });
    const accepted = await service.acceptFriendRequest(requestId, receiverId);
    expect(accepted.status).toBe(FriendRequestStatus.ACCEPTED);
    expect(requests.save).toHaveBeenCalledWith({ id: requestId, senderId, receiverId, status: FriendRequestStatus.ACCEPTED });
  });

  it('does not allow an unrelated user to reject a pending request', async () => {
    requests.findOne.mockResolvedValue({ id: requestId, senderId, receiverId, status: FriendRequestStatus.PENDING });
    await expect(service.rejectFriendRequest(requestId, 'third-party')).rejects.toThrow(BadRequestException);
    expect(requests.save).not.toHaveBeenCalled();
  });

  it('rejects attempts to change an already-resolved request', async () => {
    requests.findOne.mockResolvedValue({ id: requestId, senderId, receiverId, status: FriendRequestStatus.ACCEPTED });
    await expect(service.rejectFriendRequest(requestId, receiverId)).rejects.toThrow(BadRequestException);
    expect(requests.save).not.toHaveBeenCalled();
  });
});
