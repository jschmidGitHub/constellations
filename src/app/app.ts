import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap'
import { NgbCarousel, NgbSlide, NgbSlideEvent } from '@ng-bootstrap/ng-bootstrap/carousel';
import { ObjectService } from './services/getObjectList.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NgbModule, NgbCarousel, NgbSlide],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  protected readonly title = signal('constellations');
  objects = signal<any[]>([]);
  private objectService = inject(ObjectService);

  images = [`https://www.star-registration.com/cdn/shop/articles/24_Grosser-Baer_00dd08e1-4f0b-4241-93a2-ee9fa92c3c6c_1200x1200.jpg?v=1748065012`,
    `https://star-name-registry.com/modules/starconstpg/views/img/new/pegasus-cons-m.jpg`,
    `https://www.star-registration.com/cdn/shop/articles/28_Herkules_c0efdffc-296f-471f-b437-e1dc34b99f22_1200x1200.jpg?v=1748064133`];

  async ngOnInit(): Promise<void> {
    console.log("Ran OnInit");
    try {
      console.log("OnInit: ", this.currentIndex);
      
      const data = await this.objectService.getObjectList(this.currentIndex);
      this.objects.set(data);
    } catch (error) {
      console.error('Failed to load objects', error);
    }
  }

  currentIndex = 0;  // Starts at 0 (first slide)
  onSlide(slideEvent: NgbSlideEvent) {
    const idParts = slideEvent.current.split('-');
    this.currentIndex = parseInt(idParts[idParts.length - 1], 10);
    console.log('Current index:', this.currentIndex);
  }
}