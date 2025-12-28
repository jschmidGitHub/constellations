import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PostConstellationService {
  async postNewConstellation(constellationName: string, constellationImageLink: string) {

    const response = await fetch(`/api/constellations/`, {
      method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            constellationName: constellationName,
            constellationImageLink: constellationImageLink
        })
    });
    if (!response.ok) {
        throw new Error('Network error doing POST to /api/constellations/');
    }
  }
}