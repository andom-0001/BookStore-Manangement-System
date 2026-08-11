const BASE_URL =
  "https://openlibrary.org/search.json";

const searchBooks = async ({
  query,
  limit = 20,
  page = 1
}) => {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    page: String(page),
    fields: [
      "title",
      "author_name",
      "isbn",
      "cover_i",
      "first_publish_year",
      "subject",
      "key"
    ].join(",")
  });

  const response = await fetch(
    `${BASE_URL}?${params.toString()}`,
    {
      headers: {
        "User-Agent":
          "BookStore/1.0 (educational project)"
      }
    }
  );

  if (!response.ok) {
    throw new Error(
      `Open Library request failed: ${response.status}`
    );
  }

  return response.json();
};

const getCoverUrl = (coverId) => {
  if (!coverId) {
    return "";
  }

  return `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
};

module.exports = {
  searchBooks,
  getCoverUrl
};