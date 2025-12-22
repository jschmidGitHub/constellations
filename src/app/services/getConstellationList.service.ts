import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ConstellationService {
  async getConstellationList() {
    const response = await fetch('/api/constellations/', {
      method: 'GET',
    });

    if (!response.ok) {
      console.error('Network error doing GET to /api/constellations');
      throw new Error('Failed to fetch constellations');
    }

    const constellationData = await response.json();
    return constellationData;
  }
}