import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@telo-run/components';

/** Whose map, heights, pictures and models the course and the runners are made from (L2-051). */
@Component({
  selector: 'tr-credits-page',
  imports: [Button, RouterLink],
  templateUrl: './credits-page.html',
  styleUrl: './credits-page.scss',
})
export class CreditsPage {}
