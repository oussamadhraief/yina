import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CallSession, CallStatus } from '../entities/call-session.entity';

@Injectable()
export class CallsService {
  constructor(
    @InjectRepository(CallSession)
    private callSessionRepository: Repository<CallSession>,
  ) {}

  async initiateCall(data: {
    roomId: string;
    callerId: string;
    calleeId: string;
  }): Promise<CallSession> {
    const callSession = this.callSessionRepository.create({
      ...data,
      status: CallStatus.INITIATED,
    });

    return this.callSessionRepository.save(callSession);
  }

  async answerCall(callSessionId: string, userId: string): Promise<CallSession> {
    const callSession = await this.callSessionRepository.findOne({
      where: { id: callSessionId },
    });

    if (!callSession) {
      throw new NotFoundException('Call session not found');
    }

    if (callSession.calleeId !== userId) {
      throw new ForbiddenException('You are not authorized to answer this call');
    }

    callSession.status = CallStatus.ACTIVE;
    callSession.startedAt = new Date();

    return this.callSessionRepository.save(callSession);
  }

  async rejectCall(callSessionId: string, userId: string): Promise<CallSession> {
    const callSession = await this.callSessionRepository.findOne({
      where: { id: callSessionId },
    });

    if (!callSession) {
      throw new NotFoundException('Call session not found');
    }

    if (callSession.calleeId !== userId) {
      throw new ForbiddenException('You are not authorized to reject this call');
    }

    callSession.status = CallStatus.REJECTED;
    callSession.endedAt = new Date();

    return this.callSessionRepository.save(callSession);
  }

  async endCall(callSessionId: string, userId: string): Promise<CallSession> {
    const callSession = await this.callSessionRepository.findOne({
      where: { id: callSessionId },
    });

    if (!callSession) {
      throw new NotFoundException('Call session not found');
    }

    if (callSession.callerId !== userId && callSession.calleeId !== userId) {
      throw new ForbiddenException('You are not part of this call');
    }

    callSession.status = CallStatus.ENDED;
    callSession.endedAt = new Date();

    if (callSession.startedAt) {
      const duration = Math.floor(
        (callSession.endedAt.getTime() - callSession.startedAt.getTime()) / 1000,
      );
      callSession.duration = duration;
    }

    return this.callSessionRepository.save(callSession);
  }

  async getCallHistory(userId: string, limit: number = 20): Promise<CallSession[]> {
    return this.callSessionRepository
      .createQueryBuilder('call')
      .where('call.callerId = :userId OR call.calleeId = :userId', { userId })
      .leftJoinAndSelect('call.caller', 'caller')
      .leftJoinAndSelect('call.callee', 'callee')
      .orderBy('call.createdAt', 'DESC')
      .take(limit)
      .getMany();
  }

  async getRoomCallHistory(roomId: string, limit: number = 20): Promise<CallSession[]> {
    return this.callSessionRepository.find({
      where: { roomId },
      relations: ['caller', 'callee'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
