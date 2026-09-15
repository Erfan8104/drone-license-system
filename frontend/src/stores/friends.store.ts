import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as friendsService from '@/services/friends.service';
import type { Friend } from '@/types/friend';

export const useFriendsStore = defineStore('friends', () => {
  const friends = ref<Friend[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchFriends() {
    loading.value = true;
    error.value = null;
    try {
      friends.value = await friendsService.listFriends();
    } catch (err: any) {
      error.value = err?.response?.data?.error?.message ?? 'خطا در دریافت لیست دوستان';
    } finally {
      loading.value = false;
    }
  }

  async function addFriend(input: friendsService.FriendFormInput) {
    const friend = await friendsService.createFriend(input);
    friends.value.unshift(friend);
    return friend;
  }

  async function editFriend(id: string, input: Partial<friendsService.FriendFormInput>) {
    const updated = await friendsService.updateFriend(id, input);
    const index = friends.value.findIndex((f) => f.id === id);
    if (index !== -1) friends.value[index] = updated;
    return updated;
  }

  async function removeFriendImage(friendId: string, imageId: string) {
    await friendsService.deleteFriendImage(friendId, imageId);
    const friend = friends.value.find((f) => f.id === friendId);
    if (friend) friend.images = friend.images.filter((img) => img.id !== imageId);
  }

  async function removeFriend(id: string) {
    await friendsService.deleteFriend(id);
    friends.value = friends.value.filter((f) => f.id !== id);
  }

  return {
    friends,
    loading,
    error,
    fetchFriends,
    addFriend,
    editFriend,
    removeFriendImage,
    removeFriend,
  };
});
