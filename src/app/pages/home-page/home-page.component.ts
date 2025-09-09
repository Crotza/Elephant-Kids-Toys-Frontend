import { Component, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeProductsComponent } from '../../components/home-products/home-products.component';
import { AboutUsComponent } from '../../components/about-us/about-us.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, HomeProductsComponent, AboutUsComponent, TranslateModule],
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss']
})
export class HomePageComponent implements AfterViewInit {

  ngAfterViewInit() {
    const slides = document.querySelector('.slides') as HTMLElement;
    const slideImages = document.querySelectorAll('.slide');
    let currentIndex = 0;
    const slideInterval = 3000;

    function nextSlide() {
      currentIndex = (currentIndex + 1) % slideImages.length;
      slides.style.transform = `translateX(${-currentIndex * 100}%)`;
    }

    setInterval(nextSlide, slideInterval);
  }
}
