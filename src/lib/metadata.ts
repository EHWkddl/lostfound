export type ItemInput = {
  itemId: string
  name: string
  description: string
  imageUrl: string
  category: string
  foundLocation: string
  storageLocation: string
  status: string
}

// 기획서의 metadata JSON 형식 그대로 생성
export function buildMetadata(input: ItemInput) {
  return {
    name: input.name,
    description: input.description,
    image: input.imageUrl,
    attributes: [
      { trait_type: 'category', value: input.category },
      { trait_type: 'location', value: input.foundLocation },
      { trait_type: 'storageLocation', value: input.storageLocation },
      { trait_type: 'status', value: input.status },
    ],
  }
}

// IPFS 대신 Supabase row를 가리키는 임시 URI (발표: "추후 IPFS CID로 대체 가능")
export function buildMetadataURI(itemId: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'supabase://local'
  return `${base}/rest/v1/items?item_id=eq.${itemId}`
}

// metadata에서 attribute 값 꺼내기
export function getAttr(metadata: any, trait: string): string {
  const attrs = metadata?.attributes ?? []
  const found = attrs.find((a: any) => a.trait_type === trait)
  return found?.value ?? '-'
}
