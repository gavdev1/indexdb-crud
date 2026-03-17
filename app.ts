interface User {
    id?: number;
    name: string;
    email: string;
    phone: string;
    department: string;
}

class IndexedDBManager {
    private dbName: string;
    private version: number;
    private db: IDBDatabase | null = null;

    constructor(dbName: string = 'UserDatabase', version: number = 1) {
        this.dbName = dbName;
        this.version = version;
    }

    async init(): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                reject(new Error(`Error opening database: ${request.error}`));
            };

            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
                const db = (event.target as IDBOpenDBRequest).result;
                
                if (!db.objectStoreNames.contains('users')) {
                    const objectStore = db.createObjectStore('users', { 
                        keyPath: 'id', 
                        autoIncrement: true 
                    });
                    
                    objectStore.createIndex('name', 'name', { unique: false });
                    objectStore.createIndex('email', 'email', { unique: true });
                    objectStore.createIndex('department', 'department', { unique: false });
                }
            };
        });
    }

    async addUser(user: Omit<User, 'id'>): Promise<number> {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(['users'], 'readwrite');
            const objectStore = transaction.objectStore('users');
            const request = objectStore.add(user);

            request.onsuccess = () => {
                resolve(request.result as number);
            };

            request.onerror = () => {
                reject(new Error(`Error adding user: ${request.error}`));
            };
        });
    }

    async getAllUsers(): Promise<User[]> {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(['users'], 'readonly');
            const objectStore = transaction.objectStore('users');
            const request = objectStore.getAll();

            request.onsuccess = () => {
                resolve(request.result as User[]);
            };

            request.onerror = () => {
                reject(new Error(`Error getting users: ${request.error}`));
            };
        });
    }

    async getUserById(id: number): Promise<User | null> {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(['users'], 'readonly');
            const objectStore = transaction.objectStore('users');
            const request = objectStore.get(id);

            request.onsuccess = () => {
                resolve(request.result as User || null);
            };

            request.onerror = () => {
                reject(new Error(`Error getting user: ${request.error}`));
            };
        });
    }

    async updateUser(id: number, user: Partial<User>): Promise<void> {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        // First get the existing user
        const existingUser = await this.getUserById(id);
        if (!existingUser) {
            throw new Error('User not found');
        }

        // Then update in a separate transaction
        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(['users'], 'readwrite');
            const objectStore = transaction.objectStore('users');
            
            const updatedUser = { ...existingUser, ...user, id };
            const request = objectStore.put(updatedUser);

            request.onsuccess = () => {
                resolve();
            };

            request.onerror = () => {
                reject(new Error(`Error updating user: ${request.error}`));
            };
        });
    }

    async deleteUser(id: number): Promise<void> {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(['users'], 'readwrite');
            const objectStore = transaction.objectStore('users');
            const request = objectStore.delete(id);

            request.onsuccess = () => {
                resolve();
            };

            request.onerror = () => {
                reject(new Error(`Error deleting user: ${request.error}`));
            };
        });
    }

    async searchUsers(query: string): Promise<User[]> {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(['users'], 'readonly');
            const objectStore = transaction.objectStore('users');
            const request = objectStore.getAll();

            request.onsuccess = () => {
                const users = request.result as User[];
                const filteredUsers = users.filter(user => 
                    user.name.toLowerCase().includes(query.toLowerCase()) ||
                    user.email.toLowerCase().includes(query.toLowerCase()) ||
                    user.phone.toLowerCase().includes(query.toLowerCase()) ||
                    user.department.toLowerCase().includes(query.toLowerCase())
                );
                resolve(filteredUsers);
            };

            request.onerror = () => {
                reject(new Error(`Error searching users: ${request.error}`));
            };
        });
    }
}

class UserInterface {
    private dbManager: IndexedDBManager;
    private editingUserId: number | null = null;

    constructor() {
        this.dbManager = new IndexedDBManager();
        this.initializeEventListeners();
    }

    private initializeEventListeners(): void {
        document.addEventListener('DOMContentLoaded', async () => {
            try {
                await this.dbManager.init();
                await this.loadUsers();
                this.setupFormHandlers();
                this.setupSearchHandlers();
            } catch (error) {
                this.showNotification('Error al inicializar la aplicación', 'error');
                console.error('Initialization error:', error);
            }
        });
    }

    private setupFormHandlers(): void {
        const form = document.getElementById('userForm') as HTMLFormElement;
        const cancelBtn = document.getElementById('cancelBtn') as HTMLButtonElement;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleFormSubmit();
        });

        cancelBtn.addEventListener('click', () => {
            this.resetForm();
        });
    }

    private setupSearchHandlers(): void {
        const searchInput = document.getElementById('searchInput') as HTMLInputElement;
        const clearSearchBtn = document.getElementById('clearSearchBtn') as HTMLButtonElement;

        searchInput.addEventListener('input', async () => {
            const query = searchInput.value.trim();
            if (query) {
                await this.searchUsers(query);
            } else {
                await this.loadUsers();
            }
        });

        clearSearchBtn.addEventListener('click', () => {
            searchInput.value = '';
            this.loadUsers();
        });
    }

    private async handleFormSubmit(): Promise<void> {
        const form = document.getElementById('userForm') as HTMLFormElement;
        const formData = new FormData(form);
        
        const user: Omit<User, 'id'> = {
            name: formData.get('name') as string,
            email: formData.get('email') as string,
            phone: formData.get('phone') as string,
            department: formData.get('department') as string
        };

        try {
            if (this.editingUserId) {
                await this.dbManager.updateUser(this.editingUserId, user);
                this.showNotification('Usuario actualizado exitosamente', 'success');
            } else {
                await this.dbManager.addUser(user);
                this.showNotification('Usuario agregado exitosamente', 'success');
            }
            
            this.resetForm();
            await this.loadUsers();
        } catch (error) {
            this.showNotification('Error al guardar el usuario', 'error');
            console.error('Save error:', error);
        }
    }

    private async loadUsers(): Promise<void> {
        try {
            const users = await this.dbManager.getAllUsers();
            this.displayUsers(users);
        } catch (error) {
            this.showNotification('Error al cargar los usuarios', 'error');
            console.error('Load users error:', error);
        }
    }

    private async searchUsers(query: string): Promise<void> {
        try {
            const users = await this.dbManager.searchUsers(query);
            this.displayUsers(users);
        } catch (error) {
            this.showNotification('Error al buscar usuarios', 'error');
            console.error('Search error:', error);
        }
    }

    private displayUsers(users: User[]): void {
        const tbody = document.getElementById('usersTableBody') as HTMLTableSectionElement;
        const noDataMessage = document.getElementById('noDataMessage') as HTMLDivElement;

        if (users.length === 0) {
            tbody.innerHTML = '';
            noDataMessage.style.display = 'block';
            return;
        }

        noDataMessage.style.display = 'none';
        tbody.innerHTML = users.map(user => `
            <tr>
                <td>${user.id}</td>
                <td>${this.escapeHtml(user.name)}</td>
                <td>${this.escapeHtml(user.email)}</td>
                <td>${this.escapeHtml(user.phone)}</td>
                <td>${this.escapeHtml(user.department)}</td>
                <td>
                    <div class="actions">
                        <button class="btn-edit" onclick="app.editUser(${user.id})">Editar</button>
                        <button class="btn-delete" onclick="app.deleteUser(${user.id})">Eliminar</button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    async editUser(id: number): Promise<void> {
        try {
            const user = await this.dbManager.getUserById(id);
            if (!user) {
                this.showNotification('Usuario no encontrado', 'error');
                return;
            }

            this.editingUserId = id;
            const form = document.getElementById('userForm') as HTMLFormElement;
            const formTitle = document.getElementById('formTitle') as HTMLHeadingElement;
            const submitBtn = document.getElementById('submitBtn') as HTMLButtonElement;
            const cancelBtn = document.getElementById('cancelBtn') as HTMLButtonElement;

            document.getElementById('userId')!.setAttribute('value', id.toString());
            (document.getElementById('name') as HTMLInputElement).value = user.name;
            (document.getElementById('email') as HTMLInputElement).value = user.email;
            (document.getElementById('phone') as HTMLInputElement).value = user.phone;
            (document.getElementById('department') as HTMLSelectElement).value = user.department;

            formTitle.textContent = 'Editar Usuario';
            submitBtn.textContent = 'Actualizar Usuario';
            cancelBtn.style.display = 'inline-block';

            form.scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            this.showNotification('Error al cargar el usuario', 'error');
            console.error('Edit user error:', error);
        }
    }

    async deleteUser(id: number): Promise<void> {
        if (!confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
            return;
        }

        try {
            await this.dbManager.deleteUser(id);
            this.showNotification('Usuario eliminado exitosamente', 'success');
            await this.loadUsers();
        } catch (error) {
            this.showNotification('Error al eliminar el usuario', 'error');
            console.error('Delete user error:', error);
        }
    }

    private resetForm(): void {
        const form = document.getElementById('userForm') as HTMLFormElement;
        const formTitle = document.getElementById('formTitle') as HTMLHeadingElement;
        const submitBtn = document.getElementById('submitBtn') as HTMLButtonElement;
        const cancelBtn = document.getElementById('cancelBtn') as HTMLButtonElement;

        form.reset();
        document.getElementById('userId')!.setAttribute('value', '');
        
        this.editingUserId = null;
        formTitle.textContent = 'Agregar Nuevo Usuario';
        submitBtn.textContent = 'Agregar Usuario';
        cancelBtn.style.display = 'none';
    }

    private showNotification(message: string, type: 'success' | 'error' | 'info'): void {
        const notification = document.getElementById('notification') as HTMLDivElement;
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');

        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    private escapeHtml(text: string): string {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

const app = new UserInterface();

declare global {
    interface Window {
        app: UserInterface;
    }
}

window.app = app;
