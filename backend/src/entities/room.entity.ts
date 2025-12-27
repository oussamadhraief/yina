import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { RoomParticipant } from './room-participant.entity';
import { Message } from './message.entity';
import { CallSession } from './call-session.entity';

export enum RoomType {
  ONE_TO_ONE = 'one_to_one',
  GROUP = 'group',
}

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  name?: string;

  @Column({
    type: 'enum',
    enum: RoomType,
    default: RoomType.ONE_TO_ONE,
  })
  type: RoomType;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => RoomParticipant, (participant) => participant.room)
  participants: RoomParticipant[];

  @OneToMany(() => Message, (message) => message.room)
  messages: Message[];

  @OneToMany(() => CallSession, (call) => call.room)
  callSessions: CallSession[];
}
