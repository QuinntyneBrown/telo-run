import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** The three parts of progress (the approved design's second row). */
@Component({
  selector: 'tr-progress-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './progress-nav.html',
  styleUrl: './progress-nav.scss',
})
export class ProgressNav {}
