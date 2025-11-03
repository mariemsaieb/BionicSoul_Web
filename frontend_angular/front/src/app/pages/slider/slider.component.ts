import { Component, ElementRef, AfterViewInit, ViewChild, QueryList, ViewChildren } from '@angular/core';

@Component({
  selector: 'app-slider',
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.css']
})
export class SliderComponent implements AfterViewInit {
  @ViewChild('carousel') carousel!: ElementRef;
  @ViewChild('list') list!: ElementRef;
  @ViewChild('nextBtn') nextButton!: ElementRef;
  @ViewChild('prevBtn') prevButton!: ElementRef;
  @ViewChild('backBtn') backButton!: ElementRef;
  @ViewChildren('seeMoreBtn') seeMoreButtons!: QueryList<ElementRef>;

  private currentIndex = 0;
  private items: HTMLElement[] = [];
  private itemCount = 0;
  private isTransitioning = false;

  ngAfterViewInit(): void {
    this.items = Array.from(this.list.nativeElement.querySelectorAll('.item'));
    this.itemCount = this.items.length;
    
    // Initialize first item as active
    this.setActiveItem(0);

    // Set up event listeners
    this.nextButton.nativeElement.addEventListener('click', () => this.next());
    this.prevButton.nativeElement.addEventListener('click', () => this.prev());

    this.seeMoreButtons.forEach(button => {
      button.nativeElement.addEventListener('click', () => this.showDetail());
    });

    this.backButton.nativeElement.addEventListener('click', () => this.hideDetail());
  }

  private setActiveItem(index: number): void {
    // Reset all items
    this.items.forEach(item => {
      item.classList.remove('active');
      item.style.opacity = '0';
      item.style.transform = 'translateX(100%) scale(0.8)';
      item.style.filter = 'blur(10px)';
    });

    // Set new active item
    this.currentIndex = index;
    const activeItem = this.items[this.currentIndex];
    activeItem.classList.add('active');
    activeItem.style.opacity = '1';
    activeItem.style.transform = 'translateX(0) scale(1)';
    activeItem.style.filter = 'blur(0)';
  }

  next(): void {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    const nextIndex = (this.currentIndex + 1) % this.itemCount;
    this.animateTransition(nextIndex, 'next');
  }

  prev(): void {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    const prevIndex = (this.currentIndex - 1 + this.itemCount) % this.itemCount;
    this.animateTransition(prevIndex, 'prev');
  }

  private animateTransition(newIndex: number, direction: 'next' | 'prev'): void {
    const currentItem = this.items[this.currentIndex];
    const newItem = this.items[newIndex];

    // Animate current item out
    currentItem.style.transition = 'all 0.5s ease-in-out';
    currentItem.style.opacity = '0';
    currentItem.style.transform = direction === 'next' 
      ? 'translateX(-100%) scale(0.8)' 
      : 'translateX(100%) scale(0.8)';
    currentItem.style.filter = 'blur(10px)';
    currentItem.classList.remove('active');

    // Prepare new item
    newItem.style.transition = 'all 0.5s ease-in-out';
    newItem.style.opacity = '0';
    newItem.style.transform = direction === 'next' 
      ? 'translateX(100%) scale(0.8)' 
      : 'translateX(-100%) scale(0.8)';
    newItem.style.filter = 'blur(10px)';

    // After a short delay to allow CSS to register changes
    setTimeout(() => {
      // Animate new item in
      newItem.style.opacity = '1';
      newItem.style.transform = 'translateX(0) scale(1)';
      newItem.style.filter = 'blur(0)';
      newItem.classList.add('active');

      // Reset transition state after animation completes
      setTimeout(() => {
        this.currentIndex = newIndex;
        this.isTransitioning = false;
        
        // Reset transition properties
        currentItem.style.transition = '';
        newItem.style.transition = '';
      }, 500);
    }, 10);
  }

  showDetail(): void {
    this.carousel.nativeElement.classList.add('showDetail');
  }

  hideDetail(): void {
    this.carousel.nativeElement.classList.remove('showDetail');
  }
}