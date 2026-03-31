import request from '@/utils/request'
import type * as types from '@/types'

export function getCategories(): Promise<types.ProductLineCategory[]> {
  return request.get('/api/v1/product-line/categories')
}

export function getDefinitions(categoryId: number): Promise<types.ProductLineDefinition[]> {
  return request.get('/api/v1/product-line/definitions', {
    params: { category_id: categoryId }
  })
}

export function updateCategory(category: types.ProductLineCategory): Promise<types.ProductLineCategory> {
  return request.post(`/api/v1/product-line/categories/${category.id}`, category)
}

export function updateDefinition(definition: types.ProductLineDefinition): Promise<types.ProductLineDefinition> {
  return request.post(`/api/v1/product-line/definitions/${definition.id}`, definition)
}

export default {
  getCategories,
  getDefinitions,
  updateCategory,
  updateDefinition
}
