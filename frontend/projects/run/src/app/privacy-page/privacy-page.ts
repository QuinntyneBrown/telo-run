import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@telo-run/components';

@Component({
  selector: 'tr-privacy-page',
  imports: [Button, RouterLink],
  templateUrl: './privacy-page.html',
  styleUrl: './privacy-page.scss',
})
export class PrivacyPage {}
