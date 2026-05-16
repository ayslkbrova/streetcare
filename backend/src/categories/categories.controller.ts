import { Controller, Get } from '@nestjs/common';
import { CategoriesService } from './categories.service';

@Controller('categories')
export class CategoriesController {
  constructor(private categoriesService: CategoriesService) {}

  @Get()
  async getCategories(): Promise<any> {
    return this.categoriesService.getCategories();
  }

  @Get('animals')
  async getAnimalCategories(): Promise<any> {
    return this.categoriesService.getAnimalCategories();
  }

  @Get('posts')
  async getPostCategories(): Promise<any> {
    return this.categoriesService.getPostCategories();
  }
}
