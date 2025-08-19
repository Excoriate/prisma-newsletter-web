/**
 * Database seed script for newsletter application
 * Creates realistic test data for local development
 */

import { db } from '../src/client';
import { emailDeliveries, posts, subscribers, users } from '../src/schema';

async function seedDatabase() {
  console.log('🌱 Starting database seed...');

  try {
    // Clear existing data for clean seed
    console.log('🗑️  Clearing existing data...');
    await db.delete(emailDeliveries);
    await db.delete(posts);
    await db.delete(subscribers);
    await db.delete(users);
    console.log('   ✅ Existing data cleared');

    // Create test authors
    console.log('👤 Creating authors...');
    const [author1, author2] = await db
      .insert(users)
      .values([
        {
          name: 'Sarah Chen',
          email: 'sarah.chen@example.com',
        },
        {
          name: 'Alex Morgan',
          email: 'alex.morgan@example.com',
        },
      ])
      .returning();

    console.log(`   ✅ Created ${[author1, author2].length} authors`);

    // Create test posts with varied statuses and dates
    console.log('📝 Creating posts...');
    const postData = [
      {
        authorId: author1.id,
        title: 'Getting Started with TypeScript in 2025',
        content:
          "TypeScript has become the de facto standard for modern web development. In this comprehensive guide, we'll explore the latest features and best practices for using TypeScript in your projects. From basic types to advanced patterns, you'll learn everything you need to know to write type-safe, maintainable code.",
        status: 'published' as const,
        publishedAt: new Date('2025-01-08T10:00:00Z'),
      },
      {
        authorId: author1.id,
        title: 'Building Scalable APIs with Hono and Cloudflare Workers',
        content:
          'Learn how to build lightning-fast APIs using Hono framework on Cloudflare Workers. This tutorial covers everything from basic routing to advanced middleware patterns, database integration, and deployment strategies for global edge computing.',
        status: 'published' as const,
        publishedAt: new Date('2025-01-05T14:30:00Z'),
      },
      {
        authorId: author2.id,
        title: 'The Future of Serverless Databases',
        content:
          "Explore the evolution of serverless databases and how they're changing the way we build applications. From connection pooling to global distribution, discover the benefits and challenges of modern database architectures.",
        status: 'published' as const,
        publishedAt: new Date('2025-01-02T09:15:00Z'),
      },
      {
        authorId: author1.id,
        title: 'Advanced React Patterns for 2025',
        content:
          'Dive deep into modern React patterns including server components, concurrent features, and performance optimization techniques. This post covers the latest React 18+ features and how to use them effectively in production applications.',
        status: 'scheduled' as const,
        scheduledFor: new Date('2025-01-15T12:00:00Z'),
      },
      {
        authorId: author2.id,
        title: 'Draft: Microservices vs Monoliths',
        content:
          'An in-depth comparison of microservices and monolithic architectures. This draft explores the trade-offs, when to choose each approach, and real-world examples from successful companies.',
        status: 'draft' as const,
      },
    ];

    const insertedPosts = await db.insert(posts).values(postData).returning();
    console.log(`   ✅ Created ${insertedPosts.length} posts`);

    // Create test subscribers
    console.log('📧 Creating subscribers...');
    const subscriberData = [
      { email: 'john.developer@gmail.com' },
      { email: 'jane.smith@company.com' },
      { email: 'mike.wilson@startup.io' },
      { email: 'lisa.brown@university.edu' },
      { email: 'david.kim@techcorp.com' },
      { email: 'emma.jones@freelance.net' },
      { email: 'chris.taylor@agency.com' },
      { email: 'olivia.davis@consulting.org' },
    ];

    const insertedSubscribers = await db.insert(subscribers).values(subscriberData).returning();
    console.log(`   ✅ Created ${insertedSubscribers.length} subscribers`);

    // Create email delivery records for published posts
    console.log('📬 Creating email delivery records...');
    const publishedPosts = insertedPosts.filter(post => post.status === 'published');
    const deliveryRecords = [];

    for (const post of publishedPosts) {
      for (const subscriber of insertedSubscribers) {
        // Simulate realistic delivery scenarios
        const isDelivered = Math.random() > 0.1; // 90% delivery success rate
        const isSent = isDelivered || Math.random() > 0.05; // 95% send success rate

        deliveryRecords.push({
          postId: post.id,
          subscriberId: subscriber.id,
          emailServiceId: isSent ? `rsnd_${Math.random().toString(36).substr(2, 9)}` : null,
          status: isDelivered
            ? ('delivered' as const)
            : isSent
              ? ('sent' as const)
              : ('failed' as const),
          sentAt: isSent ? new Date(post.publishedAt!.getTime() + Math.random() * 3600000) : null, // Sent within 1 hour
          deliveredAt: isDelivered
            ? new Date(post.publishedAt!.getTime() + Math.random() * 7200000)
            : null, // Delivered within 2 hours
        });
      }
    }

    await db.insert(emailDeliveries).values(deliveryRecords);
    console.log(`   ✅ Created ${deliveryRecords.length} email delivery records`);

    console.log('🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   👤 Authors: ${[author1, author2].length}`);
    console.log(
      `   📝 Posts: ${insertedPosts.length} (${publishedPosts.length} published, 1 scheduled, 1 draft)`,
    );
    console.log(`   📧 Subscribers: ${insertedSubscribers.length}`);
    console.log(`   📬 Email deliveries: ${deliveryRecords.length}`);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seed completed');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Seed failed:', error);
      process.exit(1);
    });
}

export { seedDatabase };
