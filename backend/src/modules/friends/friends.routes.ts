import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { friendImageUpload } from '../../config/upload';
import * as friendsController from './friends.controller';

const router = Router();

// فقط متقاضی (APPLICANT) می‌تواند دوستان خودش را مدیریت کند.
router.use(authMiddleware, roleMiddleware(['APPLICANT']));

const imageFields = friendImageUpload.fields([
  { name: 'nationalIdImage', maxCount: 1 },
  { name: 'licenseImage', maxCount: 1 },
]);

router.get('/', asyncHandler(friendsController.listFriends));
router.post('/', imageFields, asyncHandler(friendsController.createFriend));
router.get('/:id', asyncHandler(friendsController.getFriend));
router.patch('/:id', imageFields, asyncHandler(friendsController.updateFriend));
router.delete('/:id/images/:imageId', asyncHandler(friendsController.deleteFriendImage));
router.delete('/:id', asyncHandler(friendsController.deleteFriend));

export default router;
