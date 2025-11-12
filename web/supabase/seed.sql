-- SQL seed for `public.incident` table matching your schema
-- Adjust column names if your table differs

INSERT INTO public.incident (title, thumbnail, number_of_reports, latitude, longitude, address, no_of_upvotes, report_date, severity, status)
VALUES
('Faulty Wire', 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=300&fit=crop', 28, -20.3235, 57.5424, 'Royal Rd, Ernest Florent', 208, now(), 8, 'reported'),
('Large Pothole', 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop', 15, -20.3280, 57.5380, 'Sir Seewoosagur Ramgoolam St', 142, now() - interval '3 day', 6, 'validated'),
('Water Leak', 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=400&h=300&fit=crop', 42, -20.3200, 57.5450, 'Chasteauneuf Ave', 356, now() - interval '2 hour', 9, 'in-progress'),
('Road Damage', 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop', 8, -20.3150, 57.5300, 'Avenue des Immortelles', 67, now() - interval '7 day', 4, 'reported'),
('Exposed Cable', 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&h=300&fit=crop', 19, -20.3300, 57.5500, 'Pope Hennessy St', 183, now() - interval '5 day', 7, 'validated'),
('Pipe Burst', 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=400&h=300&fit=crop', 53, -20.3250, 57.5350, 'Reverend Lebrun St', 489, now() - interval '30 minute', 10, 'in-progress'),
('Deep Pothole', 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=400&h=300&fit=crop', 11, -20.3180, 57.5460, 'Boundary Rd', 94, now() - interval '4 day', 5, 'reported');

-- Note: column names used here mirror your schema: title, thumbnail, number_of_reports, latitude, longitude, address, no_of_upvotes, report_date, severity, status
