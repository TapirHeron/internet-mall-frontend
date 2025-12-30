
export interface Product {
  productId: number
  productName: string
  subTitle?: string
  price: number
  originalPrice?: number
  mainImage?: string
  imagesJson?: string[]
  description?: string
  brandName?: string
  categoryName?: string
  stock: number
  rating: number
  reviewCount?: number
  isPublished: number
  saleCount: number
}

export interface ReviewVo {
  reviewId: number
  productId: number
  userName: string
  content: string
  createTime: string
  selfCreated: boolean
  rating: number  // 添加评分字段
}
