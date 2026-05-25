import React, { useState, useEffect } from "react";
import { Button } from "@/components/Button/ButtonAdmin";
import { AdminPageHeader, AdminCard, AdminTabGroup } from "@/components/Admin";
import { toast } from "react-toastify";
import axios from "@/core/axios";
import { analyzeComment, isNegativeComment, filterNegativeComments } from "../utils/negativeCommentDetector";

interface Comment {
  id: number;
  content: string;
  created_at: string;
  update_at?: string;
  edited: boolean;
  user: {
    id: number;
    username: string;
  };
  movie: {
    id: number;
    title: string;
  };
}

const API_URL = "http://localhost:3000";

export default function AdminComments() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [deletedComments, setDeletedComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<"all" | "negative" | "clean">("all");
  const [showAnalysisDetail, setShowAnalysisDetail] = useState<number | null>(null);
  const [viewType, setViewType] = useState<"active" | "deleted">("active");

  const loadComments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/comments`);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      const commentList = Array.isArray(data) ? data : data.data || [];
      
      // Load chi tiết từng comment để lấy đầy đủ thông tin movie
      const commentsWithDetails = await Promise.all(
        commentList.map(async (comment: any) => {
          try {
            // Nếu API hỗ trợ endpoint lấy chi tiết comment
            const detailRes = await fetch(`${API_URL}/comments/${comment.id}`);
            if (detailRes.ok) {
              const detailData = await detailRes.json();
              return detailData;
            }
            return comment;
          } catch (err) {
            return comment;
          }
        })
      );
      
      setComments(commentsWithDetails);
    } catch (err) {
      console.error("Lỗi tải danh sách comment:", err);
      toast.error("Lỗi tải danh sách comment!");
    } finally {
      setLoading(false);
    }
  };

  const loadDeletedComments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/comments/deleted`);
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      const commentList = Array.isArray(data) ? data : data.data || [];
      
      const commentsWithDetails = await Promise.all(
        commentList.map(async (comment: any) => {
          try {
            const detailRes = await fetch(`${API_URL}/comments/${comment.id}`);
            if (detailRes.ok) {
              return await detailRes.json();
            }
            return comment;
          } catch (err) {
            return comment;
          }
        })
      );
      
      setDeletedComments(commentsWithDetails);
    } catch (err) {
      console.error("Lỗi tải danh sách comment đã xóa:", err);
      toast.error("Lỗi tải danh sách comment đã xóa!");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa comment này?")) return;

    try {
      await axios.delete(`/comments/${id}`);
      toast.success("Xóa comment thành công!");
      loadComments();
    } catch (err) {
      console.error("Lỗi xóa comment:", err);
      toast.error("Lỗi xóa comment!");
    }
  };

  const handlePermanentDelete = async (id: number) => {
    if (!window.confirm("Xóa vĩnh viễn comment này? Không thể khôi phục!")) return;

    try {
      await axios.delete(`/comments/${id}/permanent`);
      toast.success("Xóa vĩnh viễn thành công!");
      loadDeletedComments();
    } catch (err) {
      console.error("Lỗi xóa vĩnh viễn:", err);
      toast.error("Lỗi xóa vĩnh viễn!");
    }
  };

  const handleDeleteAllNegativeComments = async () => {
    const negativeComments = filterNegativeComments(comments);
    
    if (negativeComments.length === 0) {
      toast.info("Không có comment tiêu cực nào để xóa");
      return;
    }

    if (!window.confirm(`Bạn chắc chắn muốn xóa ${negativeComments.length} comment tiêu cực?`)) return;

    setLoading(true);
    let successCount = 0;
    let failCount = 0;

    for (const comment of negativeComments) {
      try {
        await axios.delete(`/comments/${comment.id}`);
        successCount++;
      } catch (err) {
        console.error(`Lỗi xóa comment ${comment.id}:`, err);
        failCount++;
      }
    }

    toast.success(`Đã xóa ${successCount} comment tiêu cực${failCount > 0 ? `, thất bại ${failCount}` : ""}`);
    loadComments();
    setLoading(false);
  };

  const getFilteredComments = () => {
    const sourceComments = viewType === "active" ? comments : deletedComments;
    
    if (viewType === "deleted") {
      return sourceComments;
    }
    
    if (filterType === "negative") {
      return filterNegativeComments(sourceComments);
    } else if (filterType === "clean") {
      return sourceComments.filter((c) => !isNegativeComment(c.content));
    }
    return sourceComments;
  };

  const negativeCount = comments.filter((c) => isNegativeComment(c.content)).length;

  useEffect(() => {
    if (viewType === "active") {
      loadComments();
    } else {
      loadDeletedComments();
    }
  }, [viewType]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quản lý bình luận"
        description="Kiểm duyệt, lọc comment tiêu cực và quản lý nội dung người dùng."
      />

      <AdminTabGroup
        tabs={[
          { id: "active", label: "Đang hoạt động", count: comments.length },
          { id: "deleted", label: "Đã xóa", count: deletedComments.length },
        ]}
        activeId={viewType}
        onChange={(id) => setViewType(id as "active" | "deleted")}
      />

          {/* Stats & Actions */}
          {viewType === "active" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
                  <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Tổng Comment</p>
                  <p className="text-3xl font-bold dark:text-white mt-2">{comments.length}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border-l-4 border-red-500">
                  <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Comment Tiêu Cực</p>
                  <p className="text-3xl font-bold text-red-600 dark:text-red-400 mt-2">{negativeCount}</p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border-l-4 border-green-500">
                  <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Comment Lành Mạnh</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">{comments.length - negativeCount}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mb-8">
                <Button variant="primary" onClick={loadComments} className="flex items-center gap-2">
                  🔄 Làm mới
                </Button>
                {negativeCount > 0 && (
                  <Button 
                    variant="danger" 
                    onClick={handleDeleteAllNegativeComments}
                    className="bg-red-600 hover:bg-red-700 flex items-center gap-2"
                  >
                    🗑️ Xóa tất cả tiêu cực ({negativeCount})
                  </Button>
                )}
              </div>
            </>
          )}

          {/* Filter Buttons */}
          {viewType === "active" && (
            <AdminCard className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterType("all")}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  filterType === "all"
                    ? "bg-blue-600 text-white shadow-lg scale-105"
                    : "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                📋 Tất cả ({comments.length})
              </button>
              <button
                onClick={() => setFilterType("negative")}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  filterType === "negative"
                    ? "bg-red-600 text-white shadow-lg scale-105"
                    : "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                ⚠️ Tiêu cực ({negativeCount})
              </button>
              <button
                onClick={() => setFilterType("clean")}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  filterType === "clean"
                    ? "bg-green-600 text-white shadow-lg scale-105"
                    : "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                ✓ Lành mạnh ({comments.length - negativeCount})
              </button>
            </AdminCard>
          )}

          {/* Comments Table */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full dark:border-gray-600 dark:border-t-blue-400"></div>
              <p className="text-gray-500 dark:text-gray-400 mt-4">Đang tải comment...</p>
            </div>
          ) : getFilteredComments().length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-5xl mb-4">📭</div>
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                {filterType === "all" && "Chưa có comment nào"}
                {filterType === "negative" && "Không có comment tiêu cực nào"}
                {filterType === "clean" && "Không có comment lành mạnh nào"}
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50">
              <table className="w-full">
                <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/80">
                  <tr>
                    <th className="px-4 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white w-12">
                      STT
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Nội dung Comment
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Tên Phim
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Thời gian
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Người dùng
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Đánh giá
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {getFilteredComments().map((comment: any, index: any) => {
                    const analysis = analyzeComment(comment.content);
                    return (
                      <React.Fragment key={comment.id}>
                        <tr
                          className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                            analysis.isNegative ? "bg-red-50/50 dark:bg-red-900/10" : "bg-green-50/30 dark:bg-green-900/5"
                          }`}
                        >
                          <td className="px-4 py-4 text-sm font-medium text-gray-900 dark:text-gray-100 text-center w-12">
                            {index + 1}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                            <div className="max-w-xs overflow-hidden">
                              <p className="line-clamp-3 text-sm leading-relaxed">{comment.content}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                            <div className="font-medium line-clamp-2">{comment.movie?.title || "N/A"}</div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                            <div>
                              {new Date(comment.created_at).toLocaleDateString("vi-VN", {
                                year: "numeric",
                                month: "2-digit",
                                day: "2-digit",
                              })}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(comment.created_at).toLocaleTimeString("vi-VN", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                            <div className="font-medium">{comment.user?.username || "Ẩn danh"}</div>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <div className="flex flex-col gap-2">
                              {analysis.isNegative ? (
                                <div>
                                  <span
                                    className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white ${
                                      analysis.severity === "high"
                                        ? "bg-red-600"
                                        : analysis.severity === "medium"
                                        ? "bg-orange-600"
                                        : "bg-yellow-600"
                                    }`}
                                  >
                                    {analysis.severity === "high"
                                      ? "🔴 Nguy hiểm"
                                      : analysis.severity === "medium"
                                      ? "🟠 Cảnh báo"
                                      : "🟡 Chú ý"}
                                  </span>
                                  <button
                                    onClick={() =>
                                      setShowAnalysisDetail(
                                        showAnalysisDetail === comment.id ? null : comment.id
                                      )
                                    }
                                    className="text-blue-600 dark:text-blue-400 hover:underline text-xs font-medium block mt-1"
                                  >
                                    {showAnalysisDetail === comment.id ? "Ẩn chi tiết" : "Xem chi tiết"}
                                  </button>
                                </div>
                              ) : (
                                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white bg-green-600 w-fit">
                                  ✓ Lành mạnh
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium space-x-1 whitespace-nowrap">
                            {viewType === "active" ? (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDelete(comment.id)}
                              >
                                🗑️ Xóa
                              </Button>
                            ) : (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handlePermanentDelete(comment.id)}
                                className="bg-red-700 hover:bg-red-800"
                              >
                                ⚠️ Xóa vĩnh viễn
                              </Button>
                            )}
                          </td>
                        </tr>
                        {/* Analysis Detail Row */}
                        {showAnalysisDetail === comment.id && analysis.isNegative && (
                          <tr className="bg-red-100 dark:bg-red-900/30">
                            <td colSpan={7} className="px-6 py-4">
                              <div className="space-y-2">
                                <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                  📊 Chi tiết phân tích tiêu cực
                                </h4>
                                <div className="space-y-1">
                                  {analysis.reasons.map((reason, idx) => (
                                    <div key={idx} className="flex items-start gap-2 text-sm">
                                      <span className="text-red-600 dark:text-red-400 font-bold">•</span>
                                      <p className="text-gray-700 dark:text-gray-300">{reason}</p>
                                    </div>
                                  ))}
                                </div>
                                {analysis.matchedKeywords.length > 0 && (
                                  <div className="pt-2">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                                      Từ khoá tiêu cực:
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                      {analysis.matchedKeywords.map((keyword, idx) => (
                                        <span
                                          key={idx}
                                          className="px-2 py-1 bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-200 rounded text-xs font-medium"
                                        >
                                          {keyword}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
  );
}
