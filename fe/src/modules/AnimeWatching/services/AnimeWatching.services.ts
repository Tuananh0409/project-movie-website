import axios from "@/core/axios";

export const getCommentFromMovieDetail = async (slug: string) => {
    const response = await axios.get(`movie/watching/${slug}`)
    return response.data
}

export const createView = (userId: number, movieId: number, episodeId: number) => {
  return axios.post("/view", {
    user_id: userId,
    movie_id: movieId,
    episode_id: episodeId,
  });
};


export const postComment = (movieId: number, content: string) => {
  return axios.post("/comments", { content, movie_id: movieId });
};

export const deleteComment = (id: number) => {
  return axios.delete(`/comments/${id}`);
};

export const updateComment = (id: number, content: string) => {
  return axios.patch(`/comments/${id}`, { content })
}