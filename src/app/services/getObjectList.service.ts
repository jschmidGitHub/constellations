import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ObjectService {
  async getObjectList(constellationId: number) {
    console.log("Object Service got: ", constellationId);
    
    const response = await fetch(`/api/objects/?constellationId=${encodeURIComponent(constellationId)}`, {
      method: 'GET',
    });

    if (!response.ok) {
      console.error('Network error doing GET to /api/objects with query parameter constellationId');
      throw new Error('Failed to fetch objects');
    }

    const objectData = await response.json();
    return objectData;
  }
}