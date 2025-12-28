import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { RefreshToken } from './refresh-token.entity';
import { RoomParticipant } from './room-participant.entity';
import { Message } from './message.entity';
import { CallSession } from './call-session.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  username: string;

  @Column({ nullable: true, name: 'status_message' })
  statusMessage: string;

  @Column({ nullable: true, name: 'avatar_url' })
  avatarUrl: string;

  @Column()
  @Exclude()
  password: string;

  @Column({ nullable: true })
  avatar?: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => RefreshToken, (token) => token.user)
  refreshTokens: RefreshToken[];

  @OneToMany(() => RoomParticipant, (participant) => participant.user)
  roomParticipants: RoomParticipant[];

  @OneToMany(() => Message, (message) => message.sender)
  messages: Message[];

  @OneToMany(() => CallSession, (call) => call.caller)
  callerSessions: CallSession[];

  @OneToMany(() => CallSession, (call) => call.callee)
  calleeSessions: CallSession[];
}
