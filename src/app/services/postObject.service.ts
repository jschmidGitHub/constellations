import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PostObjectService {
  async postNewObject(constellationId: number, 
    objectName: string, 
    objectDescription: string, 
    objectImageLink: string, 
    distance: number): Promise<any> {

    const response = await fetch(`/api/objects/`, {
      method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            constellationId: constellationId,
            objectName: objectName,
            objectDescription: objectDescription,
            objectImageLink: objectImageLink,
            distance: distance
        })
    });
    if (!response.ok) {
        throw new Error('Network error doing POST to /api/objects/');
    }

    const data = await response.json();
    return data;
  }
}