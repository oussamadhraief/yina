import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room, RoomType } from '../entities/room.entity';
import { RoomParticipant } from '../entities/room-participant.entity';
import { CreateRoomDto } from './dto/create-room.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private roomRepository: Repository<Room>,
    @InjectRepository(RoomParticipant)
    private participantRepository: Repository<RoomParticipant>,
  ) {}

  async createRoom(userId: string, createRoomDto: CreateRoomDto): Promise<Room> {
    const existingRoom = await this.findOneToOneRoom(userId, createRoomDto.otherUserId);
    if (existingRoom) {
      return existingRoom;
    }

    const room = this.roomRepository.create({
      name: createRoomDto.name,
      type: RoomType.ONE_TO_ONE,
    });

    const savedRoom = await this.roomRepository.save(room);

    await this.participantRepository.save([
      { roomId: savedRoom.id, userId, isAdmin: true },
      { roomId: savedRoom.id, userId: createRoomDto.otherUserId, isAdmin: false },
    ]);

    return this.findById(savedRoom.id);
  }

  async findById(roomId: string): Promise<Room> {
    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: ['participants', 'participants.user'],
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return room;
  }

  async findUserRooms(userId: string): Promise<Room[]> {
    const participants = await this.participantRepository.find({
      where: { userId },
      relations: ['room', 'room.participants', 'room.participants.user'],
    });

    return participants.map(p => p.room);
  }

  async findOneToOneRoom(userId1: string, userId2: string): Promise<Room | null> {
    const rooms = await this.roomRepository
      .createQueryBuilder('room')
      .innerJoin('room.participants', 'p1', 'p1.userId = :userId1', { userId1 })
      .innerJoin('room.participants', 'p2', 'p2.userId = :userId2', { userId2 })
      .where('room.type = :type', { type: RoomType.ONE_TO_ONE })
      .leftJoinAndSelect('room.participants', 'participants')
      .leftJoinAndSelect('participants.user', 'user')
      .getOne();

    return rooms;
  }

  async isUserInRoom(userId: string, roomId: string): Promise<boolean> {
    const participant = await this.participantRepository.findOne({
      where: { userId, roomId },
    });
    return !!participant;
  }

  async validateUserAccess(userId: string, roomId: string): Promise<void> {
    const hasAccess = await this.isUserInRoom(userId, roomId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this room');
    }
  }
}
