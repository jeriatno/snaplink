import { URL } from "../entities/URL";

export interface CreateURLInput {
    urlOriginal: string;
    urlShort: string;
}
export interface IURLRepository {
    findAllURLs(): Promise<URL[]>;
    findByURL(id: string): Promise<URL | null>;
    create(input: CreateURLInput): Promise<URL>;
}
