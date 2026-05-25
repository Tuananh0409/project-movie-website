export interface MoviePreview {
    viewsCount: number;
    episodesCount: number;
    commentsCount: number;
    id: number;
    slug: string;
    title: string;
    img_url: string

}

export interface CategoryItem {
    id: number;
    name: string;
    slug: string;
}