import { MemoryRoomRepository } from '../../../../src/lib/server/rooms/memory-repository.js';
import { RoomService } from '../../../../src/lib/server/rooms/service.js';

const service = new RoomService(new MemoryRoomRepository());

export function getRoomService(): RoomService {
  return service;
}
