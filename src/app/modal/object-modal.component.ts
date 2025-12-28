import { Component, Input, signal } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-add-object-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './object-modal.component.html',
  styleUrl: './object-modal.component.css'
})
export class ObjectModalComponent {
  
  @Input() mode: 'Add' | 'Modify' = 'Add';
  @Input({ required: true }) constellationId!: number;
  @Input({ required: true }) objectId!: number;

  // Form fields as signals
  objectName = signal<string>('');
  objectDescription = signal<string>('');
  objectImageLink = signal<string>('');
  distance = signal<number | null>(null);

  constructor(public activeModal: NgbActiveModal) {}

  onSubmit() {
    const name = this.objectName().trim();
    const description = this.objectDescription().trim();
    const imageLink = this.objectImageLink().trim();
    const dist = this.distance();

    // Validation: all fields required, distance >= 0
    if (!name || !description || !imageLink || dist === null || dist < 0) {
      alert('Please fill in all fields. Distance must be a non-negative number.');
      return;
    }

    // Close modal and return the data (including the pre-set constellationId)
    this.activeModal.close({
      constellationId: this.constellationId,
      objectId: this.objectId,
      objectName: name,
      objectDescription: description,
      objectImageLink: imageLink,
      distance: dist
    });
  }

  onCancel() {
    this.activeModal.dismiss('cancel');
  }
}