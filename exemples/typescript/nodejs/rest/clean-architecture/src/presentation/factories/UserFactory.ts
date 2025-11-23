import { UserController } from '../controllers/UserController';
import { CreateUser } from '../../application/use-cases/CreateUser';
import { GetUser } from '../../application/use-cases/GetUser';
import { GetAllUsers } from '../../application/use-cases/GetAllUsers';
import { UpdateUser } from '../../application/use-cases/UpdateUser';
import { DeleteUser } from '../../application/use-cases/DeleteUser';
import { PostgresUserRepository } from '../../infrastructure/database/repositories/PostgresUserRepository';

/**
 * UserFactory
 * Factory for creating user-related dependencies
 * Implements Dependency Injection pattern
 * This is where we wire up all dependencies following Clean Architecture principles
 */
export class UserFactory {
  /**
   * Creates and returns a fully configured UserController
   * with all dependencies injected
   */
  static createUserController(): UserController {
    // Infrastructure Layer - Repository implementation
    const userRepository = new PostgresUserRepository();

    // Application Layer - Use Cases
    const createUser = new CreateUser(userRepository);
    const getUser = new GetUser(userRepository);
    const getAllUsers = new GetAllUsers(userRepository);
    const updateUser = new UpdateUser(userRepository);
    const deleteUser = new DeleteUser(userRepository);

    // Presentation Layer - Controller
    const userController = new UserController(
      createUser,
      getUser,
      getAllUsers,
      updateUser,
      deleteUser
    );

    return userController;
  }
}