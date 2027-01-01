import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@telo-run/components';

@Component({
  selector: 'tr-help-page',
  imports: [Button, RouterLink],
  templateUrl: './help-page.html',
  styleUrl: './help-page.scss',
})
export class HelpPage {}
