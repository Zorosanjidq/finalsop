// Utility to help users get their Clerk user ID and update the mapping
import { getAllTeacherMappings } from './userMapping';

export function debugCurrentUser() {
  console.log('=== DEBUG USER MAPPING ===');
  console.log('Current user mappings:');
  console.log(getAllTeacherMappings());
  console.log('\nTo get your Clerk user ID:');
  console.log('1. Log in to the application');
  console.log('2. Open browser developer tools (F12)');
  console.log('3. Go to Console tab');
  console.log('4. Type: localStorage.getItem("clerk-db-jwt")');
  console.log('5. The result contains your user ID');
  console.log('\nOr check the network requests for a request to Clerk API');
  console.log('Your user ID will be in the request headers or response');
}

export function getAvailableTeachers() {
  return [
    { id: 'teacher1', name: 'Rajesh Sharma', username: 'rajesh.sharma' },
    { id: 'teacher2', name: 'Priya Natarajan', username: 'priya.natarajan' },
    { id: 'teacher3', name: 'David Joseph', username: 'david.joseph' },
    { id: 'teacher4', name: 'Anita Reddy', username: 'anita.reddy' },
    { id: 'teacher5', name: 'Vikram Patel', username: 'vikram.patel' },
    { id: 'teacher6', name: 'Lakshmi Kumar', username: 'lakshmi.kumar' },
    { id: 'teacher7', name: 'Ramesh Singh', username: 'ramesh.singh' },
  ];
}
