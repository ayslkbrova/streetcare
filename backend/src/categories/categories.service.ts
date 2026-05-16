import { Injectable } from '@nestjs/common';

@Injectable()
export class CategoriesService {
  getCategories(): any {
    return {
      animals: this.getAnimalCategories(),
      posts: this.getPostCategories(),
    };
  }

  getAnimalCategories(): any {
    return [
      { id: 1, name: 'Dog', icon: '🐕' },
      { id: 2, name: 'Cat', icon: '🐈' },
      { id: 3, name: 'Bird', icon: '🦜' },
      { id: 4, name: 'Rabbit', icon: '🐰' },
      { id: 5, name: 'Horse', icon: '🐴' },
      { id: 6, name: 'Other', icon: '🐾' },
    ];
  }

  getPostCategories(): any {
    return [
      { id: 1, name: 'Medical Help', icon: '🏥' },
      { id: 2, name: 'Food & Supplies', icon: '🍖' },
      { id: 3, name: 'Rescue', icon: '🚑' },
      { id: 4, name: 'Adoption', icon: '🏠' },
      { id: 5, name: 'Information', icon: 'ℹ️' },
      { id: 6, name: 'Other', icon: '⭐' },
    ];
  }
}
