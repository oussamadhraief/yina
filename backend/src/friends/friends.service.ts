import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FriendRequest, FriendRequestStatus } from '../entities/friend-request.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class FriendsService {
  constructor(
    @InjectRepository(FriendRequest)
    private friendRequestRepository: Repository<FriendRequest>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async sendFriendRequest(senderId: string, receiverId: string) {
    if (senderId === receiverId) {
      throw new BadRequestException('Cannot send friend request to yourself');
    }

    const receiver = await this.userRepository.findOne({
      where: { id: receiverId },
    });

    if (!receiver) {
      throw new NotFoundException('User not found');
    }

    // Check if request already exists
    const existingRequest = await this.friendRequestRepository.findOne({
      where: [
        { senderId, receiverId, status: FriendRequestStatus.PENDING },
        { senderId: receiverId, receiverId: senderId, status: FriendRequestStatus.PENDING },
      ],
    });

    if (existingRequest) {
      throw new ConflictException('Friend request already exists');
    }

    // Check if already friends
    const areFriends = await this.areFriends(senderId, receiverId);
    if (areFriends) {
      throw new ConflictException('Already friends');
    }

    const friendRequest = this.friendRequestRepository.create({
      senderId,
      receiverId,
      status: FriendRequestStatus.PENDING,
    });

    return this.friendRequestRepository.save(friendRequest);
  }

  async acceptFriendRequest(requestId: string, userId: string) {
    const request = await this.friendRequestRepository.findOne({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Friend request not found');
    }

    if (request.receiverId !== userId) {
      throw new BadRequestException('You can only accept requests sent to you');
    }

    if (request.status !== FriendRequestStatus.PENDING) {
      throw new BadRequestException('Request is not pending');
    }

    request.status = FriendRequestStatus.ACCEPTED;
    return this.friendRequestRepository.save(request);
  }

  async rejectFriendRequest(requestId: string, userId: string) {
    const request = await this.friendRequestRepository.findOne({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Friend request not found');
    }

    if (request.receiverId !== userId) {
      throw new BadRequestException('You can only reject requests sent to you');
    }

    if (request.status !== FriendRequestStatus.PENDING) {
      throw new BadRequestException('Request is not pending');
    }

    request.status = FriendRequestStatus.REJECTED;
    return this.friendRequestRepository.save(request);
  }

  async getPendingRequests(userId: string) {
    return this.friendRequestRepository.find({
      where: { receiverId: userId, status: FriendRequestStatus.PENDING },
      order: { createdAt: 'DESC' },
    });
  }

  async getSentRequests(userId: string) {
    return this.friendRequestRepository.find({
      where: { senderId: userId, status: FriendRequestStatus.PENDING },
      order: { createdAt: 'DESC' },
    });
  }

  async getFriends(userId: string) {
    const acceptedRequests = await this.friendRequestRepository.find({
      where: [
        { senderId: userId, status: FriendRequestStatus.ACCEPTED },
        { receiverId: userId, status: FriendRequestStatus.ACCEPTED },
      ],
    });

    const friendIds = acceptedRequests.map((req) =>
      req.senderId === userId ? req.receiverId : req.senderId,
    );

    if (friendIds.length === 0) {
      return [];
    }

    return this.userRepository
      .createQueryBuilder('user')
      .where('user.id IN (:...friendIds)', { friendIds })
      .select(['user.id', 'user.username', 'user.email', 'user.statusMessage', 'user.avatarUrl'])
      .getMany();
  }

  async areFriends(userId1: string, userId2: string): Promise<boolean> {
    const request = await this.friendRequestRepository.findOne({
      where: [
        { senderId: userId1, receiverId: userId2, status: FriendRequestStatus.ACCEPTED },
        { senderId: userId2, receiverId: userId1, status: FriendRequestStatus.ACCEPTED },
      ],
    });

    return !!request;
  }

  async removeFriend(userId: string, friendId: string) {
    const request = await this.friendRequestRepository.findOne({
      where: [
        { senderId: userId, receiverId: friendId, status: FriendRequestStatus.ACCEPTED },
        { senderId: friendId, receiverId: userId, status: FriendRequestStatus.ACCEPTED },
      ],
    });

    if (!request) {
      throw new NotFoundException('Friendship not found');
    }

    await this.friendRequestRepository.remove(request);
    return { message: 'Friend removed successfully' };
  }
}
