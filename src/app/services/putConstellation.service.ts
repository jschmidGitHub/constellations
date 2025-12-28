import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PutConstellationService {
  async putNewConstellation(constellationId: number, 
    constellationName: string, 
    constellationImageLink: string): Promise<any> {

    const response = await fetch(`/api/constellations/${encodeURIComponent(constellationId)}`, {
      method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            constellationName: constellationName,
            constellationImageLink: constellationImageLink
        })
    });
    if (!response.ok) {
        throw new Error('Network error doing PUT to /api/constellations/{id}');
    }

    const data = await response.json();
    return data;
  }
}