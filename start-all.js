const { exec, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Function to execute shell commands
function executeCommand(command, cwd = '.') {
  return new Promise((resolve, reject) => {
    console.log(`Executing: ${command} in ${cwd}`);
    exec(command, { cwd }, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error executing command: ${error}`);
        reject(error);
        return;
      }
      console.log(`Command output: ${stdout}`);
      resolve(stdout);
    });
 });
}

// Function to check if a process is running on a port
function isPortInUse(port) {
  return new Promise((resolve) => {
    const net = require('net');
    const tester = net.createServer()
      .once('error', (err) => {
        resolve(err.code === 'EADDRINUSE');
      })
      .once('listening', () => {
        tester.once('close', () => resolve(false)).close();
      })
      .listen(port);
  });
}

// Function to start a process with spawn and keep it running
function startProcess(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { ...options, stdio: 'inherit' });

    child.on('error', (err) => {
      console.error(`Failed to start process: ${command} ${args.join(' ')}`);
      reject(err);
    });

    // Resolve immediately after starting the process
    resolve(child);
 });
}

async function main() {
  console.log('Starting Learning Path Management System setup...');

  try {
    // Check if Docker is running
    console.log('Checking if Docker is running...');
    try {
      await executeCommand('docker ps');
      console.log('Docker is running');
    } catch (error) {
      console.error('Docker is not running. Please start Docker Desktop or Docker service.');
      process.exit(1);
    }

    // Check if database container is already running
    const containerStatus = await executeCommand('docker ps -q -f name=xu_db');
    if (!containerStatus.trim()) {
      console.log('Starting PostgreSQL database container...');
      await executeCommand('docker-compose up -d');
      console.log('Waiting for database to be ready...');
      // Wait for the database to be ready
      await new Promise(resolve => setTimeout(resolve, 10000));
    } else {
      console.log('Database container is already running');
    }

    // Check if node_modules exists for root, backend, and frontend
    const rootNodeModules = fs.existsSync('./node_modules');
    const backendNodeModules = fs.existsSync('./backend/node_modules');
    const frontendNodeModules = fs.existsSync('./frontend/node_modules');

    if (!rootNodeModules || !backendNodeModules || !frontendNodeModules) {
      console.log('Installing dependencies...');
      
      if (!rootNodeModules) {
        console.log('Installing root dependencies...');
        await executeCommand('npm install');
      }
      
      if (!backendNodeModules) {
        console.log('Installing backend dependencies...');
        await executeCommand('npm install', './backend');
      }
      
      if (!frontendNodeModules) {
        console.log('Installing frontend dependencies...');
        await executeCommand('npm install', './frontend');
      }
      
      console.log('Dependencies installed successfully');
    } else {
      console.log('Dependencies already installed');
    }

    // Check if ports are available
    const backendPortInUse = await isPortInUse(3000);
    if (backendPortInUse) {
      console.log('Warning: Port 3000 (backend) is already in use');
    }

    const frontendPortInUse = await isPortInUse(4200);
    if (frontendPortInUse) {
      console.log('Warning: Port 4200 (frontend) is already in use');
    }

    console.log('Starting backend server...');
    const backendProcess = startProcess('npm', ['run', 'start:dev'], { cwd: './backend' });

    // Wait a bit for the backend to start
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Set Angular analytics environment variable to avoid prompt
    const frontendOptions = { 
      cwd: './frontend', 
      stdio: 'inherit',
      env: { ...process.env, NG_CLI_ANALYTICS: 'false' }
    };
    
    console.log('Starting frontend server...');
    const frontendProcess = startProcess('npm', ['start'], frontendOptions);

    console.log('Both servers are now running!');
    console.log('Backend API available at: http://localhost:3000');
    console.log('Frontend available at: http://localhost:4200');
    console.log('Press Ctrl+C to stop both servers');

    // Keep the script running
    process.on('SIGINT', () => {
      console.log('\nShutting down servers...');
      try {
        // Try to kill the spawned processes
        if (backendProcess) {
          backendProcess.kill();
        }
        if (frontendProcess) {
          frontendProcess.kill();
        }
      } catch (e) {
        console.error('Error shutting down processes:', e);
      }
      process.exit(0);
    });

  } catch (error) {
    console.error('Error during setup:', error);
    process.exit(1);
  }
}

main();
