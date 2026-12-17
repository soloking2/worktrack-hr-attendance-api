export const pagination = (pageCount?: string, limit?: string) => {
    const page = Number.parseInt(pageCount || "1", 10);
    const pageSize = Number.parseInt(limit || "50", 10);
    const skip = (page - 1) * pageSize;
    

    return {
        skip,
        page,
        pageSize
    }

}