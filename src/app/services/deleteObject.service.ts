import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DeleteObjectService {
  async deleteObject(objectId: number): Promise<any> {

    const response = await fetch(`/api/objects/${encodeURIComponent(objectId)}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Network error doing DELETE to /api/objects/');
    }

    const data = await response.json();
    return data;
  }
}