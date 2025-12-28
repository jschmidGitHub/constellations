import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PutObjectService {
  async putNewObject(constellationId: number, 
    objectId: number, 
    objectName: string, 
    objectDescription: string, 
    objectImageLink: string, 
    distance: number): Promise<any> {

    const response = await fetch(`/api/objects/${encodeURIComponent(objectId)}`, {
      method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            constellationId: constellationId,
            objectId: objectId,
            objectName: objectName,
            objectDescription: objectDescription,
            objectImageLink: objectImageLink,
            distance: distance
        })
    });
    if (!response.ok) {
        throw new Error('Network error doing PUT to /api/objects/{id}');
    }

    const data = await response.json();
    return data;
  }
}