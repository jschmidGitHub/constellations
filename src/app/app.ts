import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgbCarousel, NgbSlide, NgbSlideEvent } from '@ng-bootstrap/ng-bootstrap/carousel';
import { ConstellationModalComponent } from './modal/constellation-modal.component';
import { ObjectModalComponent } from './modal/object-modal.component';
import { ConstellationService } from './services/getConstellationList.service';
import { ObjectService } from './services/getObjectList.service';
import { PostConstellationService } from './services/postConstellation.service';
import { DeleteConstellationService } from './services/deleteConstellation.service';
import { DeleteObjectService } from './services/deleteObject.service';
import { PostObjectService } from './services/postObject.service';
import { PutConstellationService } from './services/putConstellation.service';
import { PutObjectService } from './services/putObject.service';


@Component({
  selector: 'app-root',
  imports: [NgbModule, NgbCarousel, NgbSlide, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  protected readonly title = signal('constellations');
  currentSlideId = signal<string>('slide-0');
  objects = signal<any[]>([]);
  constellations = signal<any[]>([]);
  selectedObject = signal<any | null>(null);
  constellationIds = signal<number[]>([]);
  currentConstellationId = -1;
  private maxReadOnlyConstellationId = 6;
  private maxReadOnlyObjectId = 18;
  private objectService = inject(ObjectService);
  private constellationService = inject(ConstellationService);
  private modalService = inject(NgbModal);
  private postConstellationService = inject(PostConstellationService);
  private deleteConstellationService = inject(DeleteConstellationService);
  private deleteObjectService = inject(DeleteObjectService);
  private postObjectService = inject(PostObjectService);
  private putConstellationService = inject(PutConstellationService);
  private putObjectService = inject(PutObjectService);

  images: string[] = [];

  async ngOnInit(): Promise<void> {
    await this.getNewDisplayData();
    await this.getObjectList();
  }

  private async getNewDisplayData() {
    await this.getConstellationList();
    this.images = [];
    const ids: number[] = [];

    for (const constellation of this.constellations()) {
      this.images.push(constellation.ImageLink);
      ids.push(constellation.Id);
    }
    this.constellationIds.set(ids);

    if (ids.length > 0) {
      this.currentConstellationId = ids[0];  // First constellation
    }
  }

  getConstellationName(index: number): string {
    const constellation = this.constellations()[index];
    return constellation?.Name || `Constellation ${index + 1}`;
  }

  private async getConstellationList() {
    try {
      const data = await this.constellationService.getConstellationList();
      this.constellations.set(data);
    } catch (error) {
      console.error('Failed to load list of constellations');
    }
  }

  private async getObjectList() {
    try {
      const data = await this.objectService.getObjectList(this.currentConstellationId);
      this.objects.set(data);
    } catch (error) {
      console.error('Failed to load objects', error);
    }
  }

  async onSlide(slideEvent: NgbSlideEvent): Promise<void> {
    const idParts = slideEvent.current.split('-');
    const slideIdx = parseInt(idParts[idParts.length - 1], 10);

    const storedId = this.constellationIds()[slideIdx];
    if (storedId !== undefined) {
      this.currentConstellationId = storedId;
    }

    this.currentSlideId.set(slideEvent.current);  // Keep in sync
    await this.getObjectList();
    this.selectedObject.set(null);
  }

  handleAddConstellation() {
    (document.activeElement as HTMLElement)?.blur();
    const modalRef = this.modalService.open(ConstellationModalComponent);

    // Add an object
    modalRef.componentInstance.mode = 'Add';

    modalRef.result
      .then(async (result) => {
        if (result) {
          await this.postConstellationService.postNewConstellation(
            result.constellationName,
            result.constellationImageLink
          );

          await this.getNewDisplayData();
          this.objects.set([]);
          this.selectedObject.set(null);

          // Move carousel to the newly added constellation
          const newIndex = this.images.length - 1;
          this.currentSlideId.set('slide-' + newIndex);
          this.currentConstellationId = this.images.length;
        }
      })
      .catch((dismissReason) => {
        console.log('Modal dismissed:', dismissReason);
      });
  }

  handleModifyConstellation() {
    (document.activeElement as HTMLElement)?.blur();
    const modalRef = this.modalService.open(ConstellationModalComponent);

    // Add an object
    modalRef.componentInstance.mode = 'Modify';

    // Pass the current constellation ID
    modalRef.componentInstance.constellationId = this.currentConstellationId;

    if(this.currentConstellationId <= this.maxReadOnlyConstellationId) {
      alert('This constellation is read-only and cannot be deleted.  Please add a new constellation to enable testing deletion.');
      return;
    }

    modalRef.result
      .then(async (result) => {
        if (result) {
          await this.putConstellationService.putNewConstellation(
            result.constellationId,
            result.constellationName,
            result.constellationImageLink
          );

          this.selectedObject.set(null);
          await this.getNewDisplayData();
        }
      })
      .catch((dismissReason) => {
        // User dismissed (cancel or ESC or backdrop click)
        console.log('Modal dismissed:', dismissReason);
      });
  }

  async handleDeleteConstellation() {

    if(this.currentConstellationId <= this.maxReadOnlyConstellationId) {
      alert('This constellation is read-only and cannot be deleted.  Please add a new constellation to enable testing deletion.');
      return;
    }
    await this.deleteConstellationService.deleteConstellation(this.currentConstellationId);
    
    await this.getNewDisplayData();
    this.currentConstellationId = 1;
    this.currentSlideId.set('slide-0');
  }

  handleAddObject() {
    (document.activeElement as HTMLElement)?.blur();
    const modalRef = this.modalService.open(ObjectModalComponent);

    // Add an object
    modalRef.componentInstance.mode = 'Add';

    // Pass the current constellation ID
    modalRef.componentInstance.constellationId = this.currentConstellationId;

    modalRef.result
      .then(async (result) => {
        if (result) {
          await this.postObjectService.postNewObject(
            result.constellationId,
            result.objectName,
            result.objectDescription,
            result.objectImageLink,
            result.distance
          );

          // Refresh the object list for the current constellation
          await this.getObjectList();
        }
      })
      .catch(() => {
        // Modal dismissed
      });
  }

  handleModifyObject() {
    (document.activeElement as HTMLElement)?.blur();

    if (this.selectedObject()) {
      if(this.selectedObject()!.Id <= this.maxReadOnlyObjectId) {
        alert('This object is read-only and cannot be deleted.  Please add a new object to enable testing deletion.');
        return;
      }
      const modalRef = this.modalService.open(ObjectModalComponent);

      // Modify an object
      modalRef.componentInstance.mode = 'Modify';

      // Pass the current constellation ID
      modalRef.componentInstance.constellationId = this.currentConstellationId;

      // Pass the current object ID
      modalRef.componentInstance.objectId = this.selectedObject()!.Id;

      modalRef.result
        .then(async (result) => {
          if (result) {
            await this.putObjectService.putNewObject(
              result.constellationId,
              result.objectId,
              result.objectName,
              result.objectDescription,
              result.objectImageLink,
              result.distance
            );

            this.selectedObject.set(null);

            // Refresh the object list for the current constellation
            await this.getObjectList();
          }
        })
        .catch(() => {
          // Modal dismissed
        });
    } else {
      alert('Please select an object to modify.');
    }
  }

  async handleDeleteObject() {

    if (this.selectedObject()) {

      if(this.selectedObject()!.Id <= this.maxReadOnlyObjectId) {
        alert('This object is read-only and cannot be deleted.  Please add a new object to enable testing deletion.');
        return;
      }

      await this.deleteObjectService.deleteObject(this.selectedObject()!.Id);
      await this.getObjectList();
      this.selectedObject.set(null);
    } else {
      alert('Please select an object to delete.');
    }
  }
}