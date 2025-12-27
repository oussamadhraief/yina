import { Controller, Get, UseGuards, Request, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CallsService } from './calls.service';

@ApiTags('Calls')
@Controller('calls')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CallsController {
  constructor(private readonly callsService: CallsService) {}

  @Get('history')
  @ApiOperation({ summary: 'Get user call history' })
  @ApiResponse({ status: 200, description: 'Call history retrieved' })
  async getCallHistory(@Request() req, @Query('limit') limit?: number) {
    return this.callsService.getCallHistory(req.user.id, limit ? +limit : 20);
  }

  @Get('room/:roomId')
  @ApiOperation({ summary: 'Get room call history' })
  @ApiResponse({ status: 200, description: 'Room call history retrieved' })
  async getRoomCallHistory(@Param('roomId') roomId: string, @Query('limit') limit?: number) {
    return this.callsService.getRoomCallHistory(roomId, limit ? +limit : 20);
  }
}
