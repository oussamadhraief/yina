import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { CallsGateway } from './calls.gateway';
import { CallsService } from './calls.service';
import { CallsController } from './calls.controller';
import { CallSession } from '../entities/call-session.entity';
import { RoomsModule } from '../rooms/rooms.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CallSession]),
    JwtModule.register({}),
    RoomsModule,
    UsersModule,
  ],
  controllers: [CallsController],
  providers: [CallsGateway, CallsService],
  exports: [CallsService],
})
export class CallsModule {}
