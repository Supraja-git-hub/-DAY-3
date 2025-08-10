
        const API_URL = 'https://jsonplaceholder.typicode.com/users';
        let users = [];
        
        
        const usersList = document.getElementById('usersList');
        const logList = document.getElementById('logList');
        const getUsersBtn = document.getElementById('getUsers');
        const addUserBtn = document.getElementById('addUser');
        const processDataBtn = document.getElementById('processData');
        const clearLogsBtn = document.getElementById('clearLogs');
        const totalUsersEl = document.getElementById('totalUsers');
        const activeUsersEl = document.getElementById('activeUsers');
        const domainsEl = document.getElementById('domains');
        
        
        function addLogEntry(method, message) {
            const logEntry = document.createElement('div');
            logEntry.className = `log-entry ${method.toLowerCase()}`;
            
            const timestamp = new Date().toLocaleTimeString();
            logEntry.innerHTML = `
                <span class="timestamp">[${timestamp}]</span>
                <span class="method">${method}</span>: ${message}
            `;
            
            logList.prepend(logEntry);
        }
        
        
        function customForEach(array, callback) {
            for (let i = 0; i < array.length; i++) {
                callback(array[i], i, array);
            }
        }
        
        
        function customFilter(array, callback) {
            const result = [];
            for (let i = 0; i < array.length; i++) {
                if (callback(array[i], i, array)) {
                    result.push(array[i]);
                }
            }
            return result;
        }
        
        
        function formatName(name) {
            return name
                .toLowerCase()
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        }
        
        
        function getEmailDomain(email) {
            return email.substring(email.indexOf('@') + 1);
        }
        

        function updateStats() {
            totalUsersEl.textContent = users.length;
            
            
            const activeUsers = customFilter(users, user => user.id % 2 === 0);
            activeUsersEl.textContent = activeUsers.length;
            
            
            const uniqueDomains = new Set(users.map(user => getEmailDomain(user.email)));
            domainsEl.textContent = uniqueDomains.size;
        }
        
        
        function displayUsers(userList = users) {
            usersList.innerHTML = '';
            
            if (userList.length === 0) {
                usersList.innerHTML = '<p class="empty-message">No users found</p>';
                return;
            }
            
            
            customForEach(userList, (user) => {
                const userCard = document.createElement('div');
                userCard.className = 'user-card';
                
                userCard.innerHTML = `
                    <div class="user-header">
                        <div class="user-name">${formatName(user.name)}</div>
                        <div class="user-id">ID: ${user.id}</div>
                    </div>
                    <div class="user-email">
                        <i>✉️</i> ${user.email}
                    </div>
                    <div class="user-company">
                        <i>🏢</i> ${user.company.name}
                    </div>
                    <div class="user-status">
                        <span class="status-indicator ${user.id % 2 === 0 ? 'status-active' : 'status-inactive'}"></span>
                        ${user.id % 2 === 0 ? 'Active' : 'Inactive'}
                    </div>
                    <div class="user-actions">
                        <button class="action-btn edit-btn" data-id="${user.id}">Edit</button>
                        <button class="action-btn delete-btn" data-id="${user.id}">Delete</button>
                    </div>
                `;
                
                usersList.appendChild(userCard);
            });
            
            
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', () => updateUser(parseInt(btn.dataset.id)));
            });
            
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', () => deleteUser(parseInt(btn.dataset.id)));
            });
        }
        

        function fetchUsers() {
            addLogEntry('GET', `Fetching users from ${API_URL}`);
            
            fetch(API_URL)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.json();
                })
                .then(data => {
                    users = data;
                    displayUsers();
                    updateStats();
                    addLogEntry('INFO', `Successfully fetched ${users.length} users`);
                })
                .catch(error => {
                    addLogEntry('ERROR', `Failed to fetch users: ${error.message}`);
                });
        }
        

        function addNewUser() {
            const newUser = {
                name: 'Alice Johnson',
                email: 'alice@example.com',
                phone: '1-770-736-8031',
                website: 'alice.org',
                company: {
                    name: 'Alice Corp',
                    catchPhrase: 'Multi-layered client-server neural-net',
                    bs: 'harness real-time e-markets'
                }
            };
            
            addLogEntry('POST', `Adding new user: ${newUser.name}`);
            
            fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newUser)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to add user');
                }
                return response.json();
            })
            .then(data => {
                
                const addedUser = {...newUser, id: users.length + 1};
                users.unshift(addedUser);
                
                displayUsers();
                updateStats();
                addLogEntry('INFO', `Added new user: ${addedUser.name} (ID: ${addedUser.id})`);
            })
            .catch(error => {
                addLogEntry('ERROR', `Failed to add user: ${error.message}`);
            });
        }
        

        function updateUser(userId) {
            const user = users.find(u => u.id === userId);
            if (!user) return;
            
            addLogEntry('PUT', `Updating user ID ${userId}`);
            
        
            const updatedUser = {
                ...user,
                name: `Updated ${user.name}`,
                email: `updated.${user.email}`
            };
            
            fetch(`${API_URL}/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedUser)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to update user');
                }
                return response.json();
            })
            .then(data => {
            
                const index = users.findIndex(u => u.id === userId);
                if (index !== -1) {
                    users[index] = updatedUser;
                }
                
                displayUsers();
                addLogEntry('INFO', `Updated user ID ${userId}: ${updatedUser.name}`);
            })
            .catch(error => {
                addLogEntry('ERROR', `Failed to update user: ${error.message}`);
            });
        }
        
        function deleteUser(userId) {
            const user = users.find(u => u.id === userId);
            if (!user) return;
            
            addLogEntry('DELETE', `Deleting user ID ${userId}`);
            
            fetch(`${API_URL}/${userId}`, {
                method: 'DELETE'
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to delete user');
                }
                
                
                users = users.filter(u => u.id !== userId);
                
                displayUsers();
                updateStats();
                addLogEntry('INFO', `Deleted user ID ${userId}: ${user.name}`);
            })
            .catch(error => {
                addLogEntry('ERROR', `Failed to delete user: ${error.message}`);
            });
        }
        

        function processUserData() {
            if (users.length === 0) {
                addLogEntry('INFO', 'No users to process. Load users first.');
                return;
            }
            
            addLogEntry('INFO', 'Processing user data...');
            
            
            const processedData = users
                .filter(user => user.id % 2 === 0) 
                .map(user => ({
                    id: user.id,
                    name: formatName(user.name),
                    email: user.email,
                    domain: getEmailDomain(user.email),
                    initials: user.name
                        .split(' ')
                        .map(part => part.charAt(0))
                        .join(''),
                    username: user.username.toLowerCase()
                }));
            
        
            const firstUser = processedData[0];
            if (firstUser) {
                const keys = Object.keys(firstUser);
                const values = Object.values(firstUser);
                
                addLogEntry('INFO', `Object keys for processed user: ${keys.join(', ')}`);
                addLogEntry('INFO', `Object values for first user: ${values.join(', ')}`);
            }
            
            
            addLogEntry('INFO', 'Starting promise chain: Fetch -> Filter -> Process -> Render');
            
        
            new Promise((resolve) => {
                setTimeout(() => {
                    resolve(users);
                }, 500);
            })
            .then(userData => {
        
                return customFilter(userData, user => user.id % 2 === 0);
            })
            .then(activeUsers => {
                
                return activeUsers.map(user => ({
                    ...user,
                    name: formatName(user.name)
                }));
            })
            .then(processedUsers => {
    
                displayUsers(processedUsers);
                addLogEntry('INFO', `Promise chain completed. Displayed ${processedUsers.length} active users`);
            });
        }
    
        getUsersBtn.addEventListener('click', fetchUsers);
        addUserBtn.addEventListener('click', addNewUser);
        processDataBtn.addEventListener('click', processUserData);
        clearLogsBtn.addEventListener('click', () => {
            logList.innerHTML = '';
            addLogEntry('INFO', 'Logs cleared');
        });
        
        
        addLogEntry('INFO', 'Dashboard initialized. Click "Load All Users" to start.');
    