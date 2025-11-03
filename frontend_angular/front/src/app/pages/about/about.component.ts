import { Component , ElementRef, ViewChild } from '@angular/core';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css']
})
export class AboutComponent {
  isVideoOpen1 = false;
  isVideoOpen2 = false;

  // Ouvrir la première vidéo
  openVideo1() {
    this.isVideoOpen1 = true;
    this.isVideoOpen2 = false; // Fermer la deuxième vidéo si elle est ouverte
  }

  // Ouvrir la deuxième vidéo
  openVideo2() {
    this.isVideoOpen2 = true;
    this.isVideoOpen1 = false; // Fermer la première vidéo si elle est ouverte
  }

  // Fermer la vidéo
  closeVideo() {
    this.isVideoOpen1 = false;
    this.isVideoOpen2 = false;
  }






  
}
