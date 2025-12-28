import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DeleteConstellationService {
  async deleteConstellation(constellationId: number): Promise<any> {

    const response = await fetch(`/api/constellations/${encodeURIComponent(constellationId)}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
        throw new Error('Network error doing DELETE to /api/constellations/');
    }

    const data = await response.json();
    return data;
  }
}