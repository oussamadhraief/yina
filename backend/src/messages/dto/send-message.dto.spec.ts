import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { SendMessageDto } from './send-message.dto';

describe('SendMessageDto', () => {
  const roomId = '123e4567-e89b-42d3-a456-426614174000';

  it('accepts a valid room UUID and a non-empty text message', async () => {
    const dto = plainToInstance(SendMessageDto, { roomId, content: 'Hello' });
    await expect(validate(dto)).resolves.toEqual([]);
  });

  it('rejects malformed room IDs and empty messages', async () => {
    const dto = plainToInstance(SendMessageDto, { roomId: 'not-a-uuid', content: '' });
    const errors = await validate(dto);
    expect(errors.map(e => e.property).sort()).toEqual(['content', 'roomId']);
  });

  it('rejects non-string message content', async () => {
    const dto = plainToInstance(SendMessageDto, { roomId, content: 123 });
    const errors = await validate(dto);
    expect(errors[0]?.property).toBe('content');
    expect(errors[0]?.constraints).toHaveProperty('isString');
  });
});
