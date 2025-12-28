import { Component, Input, signal } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-add-constellation-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './constellation-modal.component.html',
  styleUrl: './constellation-modal.component.css'
})
export class ConstellationModalComponent {

  @Input() mode: 'Add' | 'Modify' = 'Add';
  @Input({ required: true }) constellationId!: number;
    
  // Reactive signals for the two input fields
  constellationName = signal<string>('');
  constellationImageLink = signal<string>('');

  constructor(public activeModal: NgbActiveModal) {}

  onSubmit() {
    const name = this.constellationName().trim();
    const imageLink = this.constellationImageLink().trim();

    if (name && imageLink) {
      // Pass the data back and close
      this.activeModal.close({
        constellationId: this.constellationId,
        constellationName: name,
        constellationImageLink: imageLink
      });
    } else {
      alert('Please fill in both fields.');
    }
  }

  // Called when user clicks "Cancel"
  onCancel() {
    this.activeModal.dismiss('cancel');
  }
}