import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-patient',
  standalone: true,
  imports: [ CommonModule, RouterLink, RouterOutlet],
  templateUrl: './patient.html',
  styleUrl: './patient.css'
})
export class Patient {

}
