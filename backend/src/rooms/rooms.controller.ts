import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';

@ApiTags('Rooms')
@Controller('rooms')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  @ApiOperation({ summary: 'Create or get a 1-to-1 room' })
  @ApiResponse({ status: 201, description: 'Room created or retrieved' })
  async createRoom(@Request() req, @Body() createRoomDto: CreateRoomDto) {
    return this.roomsService.createRoom(req.user.id, createRoomDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all user rooms' })
  @ApiResponse({ status: 200, description: 'List of user rooms' })
  async getUserRooms(@Request() req) {
    return this.roomsService.findUserRooms(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get room by ID' })
  @ApiResponse({ status: 200, description: 'Room details' })
  @ApiResponse({ status: 404, description: 'Room not found' })
  async getRoom(@Param('id') id: string, @Request() req) {
    await this.roomsService.validateUserAccess(req.user.id, id);
    return this.roomsService.findById(id);
  }
}
