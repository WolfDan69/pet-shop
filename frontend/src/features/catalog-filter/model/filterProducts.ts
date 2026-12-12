import type { Product } from '../../../entities/product/model/product'

export function filterProducts(products: Product[], search: string, category: string): Product[] {
  const query = search.trim().toLocaleLowerCase('ru')
  return products.filter((product) => (!category || product.category === category)
    && `${product.name} ${product.description}`.toLocaleLowerCase('ru').includes(query))
}
