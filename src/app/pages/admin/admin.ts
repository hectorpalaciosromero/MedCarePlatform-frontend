import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';


@Component({
  selector: 'app-admin',
  standalone: true,
    imports: [CommonModule, RouterLink, RouterOutlet],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css']
})
export class Admin {

}
