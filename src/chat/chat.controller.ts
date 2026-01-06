/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Controller, Get, Post, Delete, Param, Body } from '@nestjs/common';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('message')
  sendMessage(@CurrentUser() user: any, @Body() messageDto: SendMessageDto) {
    const senderId = user?.sub;
    return this.chatService.sendMessage(senderId, messageDto);
  }

  @Get(':orderId')
  getMessages(@Param('orderId') orderId: string, @CurrentUser() user: any) {
    return this.chatService.getMessages(orderId, user?.sub);
  }

  @Delete('message/:messageId')
  deleteMessage(
    @Param('messageId') messageId: string,
    @CurrentUser() user: any,
  ) {
    return this.chatService.deleteMessage(messageId, user?.sub);
  }
}
