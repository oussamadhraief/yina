import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRoomDto {
  @ApiProperty({ description: 'ID of the other user for 1-to-1 chat' })
  @IsUUID()
  @IsNotEmpty()
  otherUserId: string;

  @ApiPropertyOptional({ description: 'Optional room name' })
  @IsString()
  @IsOptional()
  name?: string;
}
